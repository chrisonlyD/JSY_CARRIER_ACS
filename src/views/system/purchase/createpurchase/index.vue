<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="70px">
      <el-form-item label="申请单状态" prop="billStatus" label-width="80px">
        <el-select  style="width: 100px"
          v-model="queryParams.billStatus"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_apply_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="成品/样品" prop="ypOrCp">
        <el-select style="width: 120px"
          v-model="queryParams.ypOrCp"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_apply_yporcp"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购类型" prop="purchaseType">
        <el-select style="width: 120px"
          v-model="queryParams.purchaseType"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_apply_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购申请单号" prop="purchaseApplyCode" label-width="100px">
        <el-input style="width: 170px;"
          v-model="queryParams.purchaseApplyCode"
          placeholder="请输入采购申请单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申请部门" prop="applyDept">
        <el-cascader v-model="queryParams.applyDept"
                     style="width: 120px"
                     placeholder="请选择"
                     :options="deptList"
                     v-hasPermi="['system:dept:list']"
                     :show-all-levels="false"
                     :props="{value: 'id' , label: 'deptName'}"
                     filterable clearable></el-cascader>
      </el-form-item>
<!--      <el-form-item label="到货时间" prop="arriveTime">-->
<!--        <el-date-picker clearable-->
<!--          v-model="queryParams.arriveTime"-->
<!--          type="date"-->
<!--          value-format="yyyy-MM-dd"-->
<!--          placeholder="请选择到货时间">-->
<!--        </el-date-picker>-->
<!--      </el-form-item>-->
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 220px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['purchase:apply:add']"
        >新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['purchase:apply:export']"
          disabled
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="applyList" @selection-change="handleSelectionChange">

      <el-table-column label="序号" align="center" type="index" />
<!--      <el-table-column label="采购申请单号" align="center" prop="purchaseApplyCode" />-->
      <el-table-column label="采购申请单号" align="center" prop="purchaseApplyCode" width="200">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.purchaseApplyCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="样品/成品" align="center" prop="ypOrCp" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_apply_yporcp" :value="scope.row.ypOrCp"/>
        </template>
      </el-table-column>

      <el-table-column label="采购类型" align="center" prop="purchaseType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_apply_type" :value="scope.row.purchaseType"/>
        </template>
      </el-table-column>
      <el-table-column label="申请部门" align="center" prop="deptName" />
      <el-table-column label="到货时间" align="center" prop="arriveTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arriveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请状态" align="center" prop="billStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_apply_status" :value="scope.row.billStatus"/>
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc" />
<!--      <el-table-column label="状态" align="center" prop="status" />-->

      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-------------------------------------------- 添加或修改采购申请对话框----------------------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成采购申请单</el-button>
          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>
          <!-- <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
        <el-form-item label="采购申请单号" prop="purchaseApplyCode" label-width="120px">
          <el-input v-model="form.purchaseApplyCode" placeholder="请输入采购申请单号" style="width:100%" disabled/>
        </el-form-item>
          </el-col>
          <el-col :span="12">
        <el-form-item label="采购类型" prop="purchaseType" label-width="120px">
          <el-select style="width:100%"
                     v-model="form.purchaseType"
                     placeholder="请选择采购类型"
                     clearable
          >
            <el-option
              v-for="dict in dict.type.tb_purchase_apply_type"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="到货时间" prop="arriveTime" label-width="120px">
              <el-date-picker clearable
                              v-model="form.arriveTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              style="width:100%"
                              placeholder="请选择到货时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请部门" prop="applyDept"  label-width="120px" >
<!--              <el-input v-model="form.applyDept" placeholder="请输入申请部门" style="width: 180px"/>-->
              <el-cascader v-model="form.applyDept"
                           style="width:100%"
                           placeholder="请选择申请部门"
                           :options="deptList"
                           :show-all-levels="false"
                           :props="{value: 'id' , label: 'deptName'}"
                           filterable clearable></el-cascader>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="成品/样品" prop="ypOrCp" label-width="120px">
              <el-select v-model="form.ypOrCp" placeholder="成品/样品" clearable  style="width:100%"  >
                <el-option
                  v-for="dict in dict.type.tb_purchase_apply_yporcp"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请人" prop="createBy" label-width="120px">
              <el-input v-model="form.createBy"   style="width:100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="billDesc" label-width="120px">
              <el-input v-model="form.billDesc" placeholder="请输入内容"  style="width:100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode"   disabled style="width:100%" placeholder="该单未选择选组件创建"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-row style="margin-bottom: 10px;">
              <el-col :span="24">
                <el-button  type="primary" v-if="addFlagIsShow" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial">添加物料</el-button>
                <el-button  type="primary" v-if="deleteFlagIsShow"  icon="el-icon-remove-outline" size="mini" @click="handleDelete2" :disabled="multiple2">删除物料</el-button>
                <el-button  type="primary" v-if="addFlagIsShow1" icon="el-icon-circle-plus-outline" size="mini" @click="AddGroupTemplate" :disabled="materialButten">添加组件</el-button>
              </el-col>
            </el-row>
            <el-table border :data="form.saleList" v-loading="loadingTable" @selection-change="handMaterial2" height="300">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  width="150"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" />
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" width="160"/>
<!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
<!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="申请数量" align="center" key="applyNum" prop="applyNum"  :show-overflow-tooltip="true" width="120" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.applyNum" type="text" size="small" maxLength = "10"
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入申请数量" required :disabled="disabled" />
                </template>
              </el-table-column>
              <el-table-column label="采购描述" align="center" key="billDesc" prop="purchaseDesc"  :show-overflow-tooltip="true" width="150">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.purchaseDesc" type="text" size="small"  placeholder="备注说明" :disabled="disabled" required  />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
<!--      <pagination-->
<!--        v-show="total>0"-->
<!--        :total="total"-->
<!--        :page.sync="queryParams.pageNum"-->
<!--        :limit.sync="queryParams.pageSize"-->
<!--        @pagination="getList"-->
<!--      />-->
    </el-dialog>


    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelMaterial" @submit.native.prevent >
      <el-form :model="queryParamsMaterialCode"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
         <el-button type="primary" size="mini" @click="submitFormMaterial" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="物料名称" prop="materialCode" >
          <el-input
            v-model="queryParamsMaterialCode.materialCode"
            placeholder="物料NO/物料名称"
            clearable
            @keyup.enter.native="handleQueryMaterial"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable3" @selection-change="handMaterial" height="580" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="55" align="center"  :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" width="150"/>
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="250"/>
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"  :show-overflow-tooltip="true" />
        <el-table-column label="申请数量" align="center" key="applyNum" prop="applyNum"  :show-overflow-tooltip="true" width="120">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.applyNum" type="text" size="small"  oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数" required maxLength = '10' />
          </template>
        </el-table-column>
        <el-table-column label="备注" align="center" key="billDesc" prop="purchaseDesc"  :show-overflow-tooltip="true" width="150">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.purchaseDesc" type="text" size="small"   placeholder="备注" required  />
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="totalMaterial>0"
        :total="totalMaterial"
        :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize"
        @pagination="getpage"
      />
    </el-dialog>
    <!-- 新增页面添加物料模板按钮弹出框 -->
    <el-dialog center :title="titleGroupTemplate" :visible.sync="openGroupTemplate"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelGroupTemplate" @submit.native.prevent >
      <el-form :model="queryParamsGroupTemplate"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
         <el-button type="primary" size="mini" @click="submitFormGroupTemplate" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="组件名称/NO" prop="templateTitle" >
          <el-input
            v-model="queryParamsGroupTemplate.templateTitle"
            placeholder="组件名称/NO"
            clearable
            @keyup.enter.native="handleQueryGroupTemplate"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryGroupTemplate">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryGroupTemplate">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table border :data="groupTemplateList" v-loading="loadingTable4" @selection-change="handGroupTemPlate" height="580" :row-key="getrowkeys1"  ref="table1">
        <el-table-column type="selection" label="序号" width="55" align="center"  :reserve-selection="true"/>
        <el-table-column label="组件NO" align="center" key="templateCode" prop="templateCode" :show-overflow-tooltip="true" min-width="100"/>
        <el-table-column label="组件名称" align="center" key="templateTitle" prop="templateTitle" :show-overflow-tooltip="true" min-width="250"/>
        <el-table-column label="描述" align="center" key="templateDesc" prop="templateDesc" :show-overflow-tooltip="true" min-width="150"/>
        <el-table-column label="申请套数" align="center" key="ploidy" prop="ploidy"  :show-overflow-tooltip="true" min-width="100">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.ploidy" type="text" size="small"  oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数" required maxLength = '10' />
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="totalGroupTemplate>0"
        :total="totalGroupTemplate"
        :page.sync="queryParamsGroupTemplate.pageNum"
        :limit.sync="queryParamsGroupTemplate.pageSize"
        @pagination="handleQueryGroupTemplate"
      />
    </el-dialog>
  </div>
</template>

<script>
import {
  listApply,
  getApply,
  delApply,
  addApply,
  updateApply,
  SelectionChangeMaterial,
  getPurchaseCodeAndName
} from '@/api/system/purchase/apply'
import { listDept, getDept, delDept, addDept, updateDept, listDeptExcludeChild } from "@/api/system/dept";
import { delDemand, getDemandCodeAndName } from '@/api/system/sale/demand'
import { selectAllByTemplateCode,selectMaterialTemplate} from "@/api/system/groupTemplate"
export default {
  name: "Apply",
  dicts: ['tb_purchase_apply_status','tb_purchase_apply_yporcp','tb_purchase_apply_type'],
  data() {
    return {
      pagelist:[],
      pagelist1:[],
      addFlagIsShow:true,
      addFlagIsShow1: true,
      disabled:false,
      deleteFlagIsShow:true,
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      disOrde:false,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩层
      loadingTable:true,
      loadingTable3:true,
      loadingTable4: true,
      // 表格树数据
      deptList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple2: true,
      //添加物料成功之后禁用
      materialButten: false,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial:0,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请表格数据
      applyList: [],
      //部门数据
      applyDeptList:[],
      // 采购申请表格所有与物料数据
      materialList: [],
      // 采购申请单表格
      groupTemplateList: [],
      // 是否显示新增页面添加物料弹出层
      openMaterial  :false,
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      // 弹出层标题
      title: "",
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      // 是否显示弹出层
      open: false,
      // 日期范围
      dateRange: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        purchaseApplyCode: null,
        ypOrCp: null,
        purchaseType: null,
        applyDept: null,
        arriveTime: null,
        billStatus: null,
        status: null,
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode:{
        pageNum: 1,
        pageSize: 10,
        materialCode:null,
        materialName:null,
        customerType: null,
        //开始与结束日期的值
        // dateRange: [],
      },
      //新增页面添加物料模板弹出参数
      queryParamsGroupTemplate:{
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        purchaseType : [
          { required: true, message: "请选择采购类型", trigger: "blur" }
        ],
        arriveTime  : [
          { required: true, message: "请选择到货时间", trigger: "blur" }
        ],
        applyDept  : [
          { required: true, message: "请选择申请部门", trigger: "blur"}
        ],
        ypOrCp  : [
          { required: true, message: "请选择成品/样品", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getDeptList();
    this.getList();
  },
  methods: {
    getDeptNameById(deptId){
      for(var i=0;i<this.applyDeptList.length;i++){
        let deptId_ = this.applyDeptList[i].id;
        if((deptId+"") == (deptId_+"")){
          return this.applyDeptList[i].deptName;
        }
      }
      return "";
    },
    getrowkeys(row) {
    return row.id
},
    getrowkeys1(row) {
      return row.id
    },
    /** 查询部门列表 */
    getDeptList() {
      this.loading = true;
      listDept(this.queryParams).then(response => {
        this.applyDeptList = response.data
        this.deptList = this.handleTree(response.data, "id");
        this.loading = false;
      });
    },
    /** 查询采购申请列表 */
    getList() {
      this.loading = true;
      let dept = this.queryParams.applyDept;
      if(dept != null){
        this.queryParams.applyDept = dept.join(",")
      }
      listApply(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.applyList = response.rows;
        for(var i=0;i<this.applyList.length;i++){
          let applyDept = this.applyList[i].applyDept
          if(applyDept != null){
            let deptArr = applyDept.split(",");
            let deptId = deptArr[deptArr.length-1];
            let deptName = this.getDeptNameById(deptId);
            this.applyList[i].deptName = deptName;
          }else{
            this.applyList[i].deptName = "";
          }
        }
        this.total = response.total;
        this.$forceUpdate();
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.materialButten = false;
      this.reset();
    },
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialCode = "";
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },

    cancelGroupTemplate() {
      this.openGroupTemplate = false;
      this.queryParamsGroupTemplate.templateTitle =  "";
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        purchaseApplyCode: null,
        ypOrCp: null,
        purchaseType: null,
        applyDept: null,
        applyDept1: null,
        arriveTime: null,
        billStatus: null,
        billDesc: null,
        status: "0",
        packingMaterialAssemblyCode:null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[],
        multipleSelection2:[],
        multipleSelection3:[],
        // 采购申请表格添加过后所选中的数据
        saleList: [],
        //物料模板添加选中的数据
        templateList: [],
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialCode = "";
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    //resetQueryGroupTemplate 重置新增表格按钮操作
    resetQueryGroupTemplate(){
      this.queryParamsGroupTemplate.templateTitle = "";
      this.handleQueryGroupTemplate();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial(val) {
      this.form.multipleSelection = val;
    },
    //新增页面表格数据多选框内容
    handMaterial2(val) {
      this.form.multipleSelection2 = val;
      this.multiple2 = !val.length
    },
    //新增页面添加物料模板多选框
    handGroupTemPlate(val){
      this.form.multipleSelection3 = val;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.addFlag = true;
      this.updateFlag = false;
      this.deleteFlag = false;
      this.addFlagIsShow = true;
      this.deleteFlagIsShow = true;
      this.addFlagIsShow1 = true;
      this.reset();
      this.open = true;
      this.loadingTable = false;
      this.title = "添加采购申请";
      this.form.purchaseApplyCode = '自动生成';
      // getPurchaseCodeAndName().then(response => {
      //   this.form.purchaseApplyCode = response.data.purchaseApplyCode;
      //   this.form.createBy = response.data.createBy;
      // });
      this.form.ypOrCp= "purchasecp";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.disabled = true;
      this.addFlag = false;
      this.updateFlag = false;
      this.deleteFlag = false;
      this.addFlagIsShow = false;
      this.deleteFlagIsShow = false;
      this.addFlagIsShow1 = false;
      this.reset();
      this.open = true;
      this.loadingTable = true;
      this.title = "采购申请详情";
      const id = row.id || this.ids
      this.currentDataId = id;
      getApply(id).then(response => {
        this.form = response.data;
        this.form.saleList = response.data.tbPurchaseApplyDetails;
        let intArr=[];
        if(response.data.applyDept!=null){
          let arr = response.data.applyDept.split(",");
          for(let t=0;t<arr.length;t++){
            intArr.push(parseInt(arr[t]))
          }
        }
        this.form.applyDept = intArr;
        if (this.form.billStatus =='ds'){
          this.deleteFlag = true;
          this.updateFlag = true;
          this.$forceUpdate();
        }
        this.loadingTable = false;
        this.$forceUpdate();
      });
    },
    //新增页面添加物料操作按钮
    handleAddMaterial() {
      this.disabled = false
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
    },

    //新增页面添加物料模板操作按钮
    AddGroupTemplate() {
      this.disabled = false
      this.openGroupTemplate = true;
      this.titleGroupTemplate = "添加组件";
      this.handleQueryGroupTemplate();
    },

    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if (!this.validateTableDataTop()) {
        this.disOrde = false;
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.applyDept!=null){
            let ttt = this.form.applyDept+'';
            this.form.applyDept = ttt;
          }
          if (this.form.id != null) {
            updateApply(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.queryParamsMaterialCode.materialCode = "";
              this.getList();
            });
          } else {
            addApply(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }else{
          this.disOrde = false;
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function() {
        return delApply(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.cancel();
      }).catch(() => {this.disOrde = false;});
    },


    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      var newArr = this.form.saleList.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode!= v.materialCode));
      // this.form.saleList = newArr;
      this.$modal.msgSuccess("操作成功");
      this.form.saleList = newArr;
      this.$forceUpdate();
      this.loadingTable = false;
      this.materialButten = false;
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('purchase/apply/export', {
        ...this.queryParams
      }, `apply_${new Date().getTime()}.xlsx`)
    },


     /** 记录分页之前的数据 */
     getpage(){
      if(this.pagelist.length===0){
      this.pagelist=this.materialList
      }else {
      this.materialList.forEach(item=>{
        let num = 0
          this.pagelist.some(val =>{
          num++
            if(val.id===item.id){
                val=item
            }else if(num===this.pagelist.length){
              this.pagelist.push(Object.assign({},item))
            }
          })
        })
      }
      this.loadingTable3 = true;
      var ids = [];
      for(var i=0; i<this.form.saleList.length ;i++){
        ids.push(this.form.saleList[i].id)
      }
      this.queryParamsMaterialCode.ids = ids+'';
      // this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable3 = false;
         for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
                     if(this.materialList[c].id===this.pagelist[d].id){
                        this.materialList[c]=this.pagelist[d]
                     }
              }
         }
       });
  },
   /** 记录分页之前的数据 */
   getpage1(){
      if(this.pagelist1.length===0){
          this.pagelist1=this.groupTemplateList
      }else {
          this.groupTemplateList.forEach(item=>{
          let num = 0
            this.pagelist1.some(val =>{
            num++
              if(val.id===item.id){
                  val=item
              }else if(num===this.pagelist1.length){
                this.pagelist1.push(Object.assign({},item))
              }
            })
          })
      }
      this.loadingTable4 = true;
      //查询新增页面添加物料模板按钮表格中的数据
      this.loadingTable4 = true;
      selectAllByTemplateCode(this.queryParamsGroupTemplate).then(response =>{
        this.groupTemplateList = response.rows;
        this.totalGroupTemplate = response.total;
        this.loadingTable4 = false;
        for(let c =0 ;c<this.groupTemplateList.length;c++){
            for(let d =0 ;d<this.pagelist1.length;d++){
                     if(this.groupTemplateList[c].id===this.pagelist1[d].id){
                        this.groupTemplateList[c]=this.pagelist1[d]
                     }
              }
         }
      });


    },



    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist=[];
      this.loadingTable3 = true;
      var ids = [];
      for(var i=0; i<this.form.saleList.length ;i++){
        ids.push(this.form.saleList[i].id)
      }
      this.queryParamsMaterialCode.ids = ids+'';
      // this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable3 = false;
      });
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    //查询新增页面添加物料模板按钮表格中的数据
    handleQueryGroupTemplate(){
      this.loadingTable4 = true;
      selectAllByTemplateCode(this.queryParamsGroupTemplate).then(response =>{
        this.groupTemplateList = response.rows;
        this.totalGroupTemplate = response.total;
        this.loadingTable4 = false;
      });
    },

    validateTableDataTop(){
      if(!this.form.purchaseType) {
        this.$modal.msgError("请选择采购类型");
        return false;
      }else if(!this.form.arriveTime) {
        this.$modal.msgError("请选择到货时间");
        return false;
      }
      else if(!this.form.applyDept) {
        this.$modal.msgError("请输入申请部门");
        return false;
      }
      else if(!this.form.ypOrCp){
        this.$modal.msgError("请选择成品/样品");
        return false;
      }
      if (this.form.saleList!=null) {
        for (let i = 0; i < this.form.saleList.length; i++) {
          if (this.form.saleList[i].applyNum == 'undefined ') {
            this.$modal.msgError("操作失败!请填写申请数量");
            this.disOrde = false;
            return false;
          }
        }
        return true;
      }else {
        this.$modal.msgError("操作失败!物料详情为空！");
        this.disOrde = false;
        return false;
      }
    },
    validateTableData(){
      if(this.form.multipleSelection.length == 0){
        this.$modal.msgError("请选择物料数据,操作失败");
        return false;
      }else{
        for(var i=0; i<this.form.multipleSelection.length;  i++){
          if(typeof(this.form.multipleSelection[i].applyNum) == 'undefined'){
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      return true;
    },

    validateTableDataTow(){
      if(this.form.multipleSelection3 == 0){
        this.$modal.msgError("请选择物料模板数据,操作失败");
        return false;
      }
      else{
        for(var i=0; i<this.form.multipleSelection3.length;  i++){
          if(typeof(this.form.multipleSelection3[i].ploidy) == 'undefined'){
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      return true;
    },

    validateTableDatafo(){
      if(this.form.multipleSelection3.length > 1){
        this.$modal.msgError("只能选择一个物料模板,请重新选择");
        return false;
      }
      return true;
    },


    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      if(!this.validateTableData()){
        return;
      }
      if(this.form.saleList.length == 0){
        this.form.saleList = this.form.multipleSelection;
        this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialCode = "";
        this.openMaterial= false;
      }else{
        for(let i = 0; i<this.form.multipleSelection.length;i++){
          for(let j=0;j<this.form.saleList.length;j++){
            if(this.form.saleList[j].materialCode == this.form.multipleSelection[i].materialCode){
              this.$modal.msgError("选中数据有已经被添加的");
              return ;
            }
          }
        }
        for(let i = 0; i<this.form.multipleSelection.length;i++){
          this.form.saleList.push(this.form.multipleSelection[i]);
        }
        this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialCode = "";
        this.openMaterial= false;
        this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })

      }

    },
    /**新增页面添加物料模板按钮表格确定按钮 */
    submitFormGroupTemplate(){
            if(!this.validateTableDataTow()){
        return;
      }
      if(!this.validateTableDatafo()){
        return;
      }
      else{
        selectMaterialTemplate(this.form).then(response => {
          this.form.saleList = response.data
          for(let k = 0;k<response.data.length;k++){
          this.$set(this.form.saleList[k], 'applyNum',  response.data[k].materialNum)

          }

          this.$set(this.form, 'packingMaterialAssemblyCode', this.form.multipleSelection3[0].templateCode )


          this.openGroupTemplate = false;
          this.materialButten =  true;
      });
      this.$modal.msgSuccess("添加物料成功");
    }

    }
  },
};
</script>
