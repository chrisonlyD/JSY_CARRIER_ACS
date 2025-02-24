<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="入库单号" prop="stockInCode">
        <el-input
          v-model="queryParams.stockInCode"
          placeholder="请输入入库单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="入库时间" prop="inTime">
        <el-date-picker clearable
          v-model="queryParams.inTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择入库时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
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

        >新增</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table :loading="loading" :data="stockinList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
<!--      <el-table-column label="送货单NO" align="center" prop="refTableCode" />-->
      <el-table-column label="入库单号" align="center" prop="stockInCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.stockInCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="载具编码绑定" align="center" prop="vehicleBind" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="vehicleCodingBinding(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.vehicleBind }}</a>
        </template>
      </el-table-column>

      <el-table-column label="入库类型" align="center" prop="inType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_stock_in_type" :value="scope.row.inType"/>
        </template>
      </el-table-column>
      <el-table-column label="存放库位" align="center" prop="inLocation" />
      <el-table-column label="入库时间" align="center" prop="inTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.inTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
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

    <!--------------------------------------------- 添加或修改其他入库单管理对话框 -------------------------------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm"  :loading ="disOrde">生成入库单</el-button>
<!--          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>-->
<!--          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>-->
          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="入库单NO" prop="stockInCode" label-width="120px">
              <el-input v-model="form.stockInCode" placeholder="入库单NO" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到货来源" prop="inType" label-width="120px">
              <el-select style="width: 100%"
                         :disabled="dis"
                         v-model="form.inType"
                         placeholder="请选择到货来源"
                         clearable
              >
                <el-option
                  v-for="dict in filteredStockInType"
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
          </el-col>
          <el-col :span="12">
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="入库库位" prop="inLocation" label-width="120px">
                <el-select v-model="form.inLocation" filterable clearable placeholder="请选择入库库位" style="width:100%" >
                  <el-option v-for="(item,index) in warehouseList" :label="item.label" :key="index" :value="item.value"></el-option>
                </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入库时间" prop="inTime" label-width="120px">
              <el-date-picker clearable
                              :disabled="dis"
                              style="width: 100%"
                              v-model="form.inTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择到达时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="billDesc" label-width="120px" >
              <el-input v-model="form.billDesc" type="text" placeholder="请输入内容" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人" prop="createBy" label-width="120px">
              <el-input v-model="form.createBy" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row >
          <el-col :span="24">
            <el-row style="margin-bottom:10px ;">
              <el-col :span="24">
                <el-button  type="primary" v-if="addMaterialFlag" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial">添加物料</el-button>
                <el-button  type="primary" v-if="deleteMaterialFlag" icon="el-icon-remove-outline" size="mini" @click="handleDelete2" :disabled="multiple2">删除物料</el-button>
              </el-col>
            </el-row>
            <el-table border :data="form.saleList" :loading="loadingTable" :key="tableKey"   @selection-change="handMaterial2" height="300">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="50px"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="70px"/>
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" min-width="50px"/>
              <!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
<!--              <el-table-column label="采购数量" align="center" key="purchaseNum" prop="purchaseNum"  :show-overflow-tooltip="true"min-width="40px" />-->
<!--              <el-table-column v-if="showOrNot" label="已入数量" align="center" key="stockinZonNum" prop="stockinZonNum"  :show-overflow-tooltip="true"min-width="40px" />-->
              <el-table-column label="本次入库" align="center" key="inNum" prop="inNum"  :show-overflow-tooltip="true" min-width="40px" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.inNum" type="text" size="small" :disabled="dis"
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入库数量" required  />
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" key="remark" prop="remark"  :show-overflow-tooltip="true" min-width="40px">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.remark" type="text" size="small"  :disabled="dis" placeholder="备注说明" required  />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
    <!------------------------------------------------------------------ 新增页面添加物料按钮弹出框 ---------------------------------------------------------->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelMaterial" @submit.native.prevent>
      <el-form :model="queryParamsMaterialCode"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
          <el-button type="primary" size="mini" @click="submitFormMaterial" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName" >
          <el-input
            v-model="queryParamsMaterialCode.materialName"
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
      <el-table border :data="materialList" :loading="loadingTable3" @selection-change="handMaterial" height="500" :row-key="getrowkeys" ref="material_table_ref">
        <el-table-column type="selection" label="序号" width="100" align="center"   :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true"/>
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"  :show-overflow-tooltip="true" />
      </el-table>
      <pagination
        v-show="totalMaterial>0"
        :total="totalMaterial"
        :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize"
        @pagination="handleSelectionChangeMaterial"
      />
    </el-dialog>

    

        <!------------------------------------------------------------------ 绑定编码对话框 ---------------------------------------------------------->
        <el-dialog center :title="titleVehcile" :visible.sync="openVehcile"  width="50%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelvehicle" @submit.native.prevent>
      <el-form :model="queryParamsVehicle"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item label="物料编码" prop="materialCode" >
          <el-select v-model="queryParamsVehicle.materialCode" clearable placeholder="物料编码" filterable style="width:300px">
                <el-option v-for="(item) in materialCodeList" :label="item" :key="item" :value="item"></el-option>
              </el-select>  
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryVehicle">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport">导入</el-button>
        </el-form-item>
        <el-form-item label="绑定数量" prop="vehicleBind">
            <el-input  v-model="vehicleBindNum" type="text" size="small"  placeholder="绑定数量" required  disabled />
      </el-form-item>
      </el-form>
      <el-table border :data="vehiclelList" :loading="loadingTable4" @selection-change="handVehicle" height="500" :row-key="getrowkeys" ref="material_table_ref">
        <el-table-column type="selection" label="序号" width="100" align="center"   :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true"/>
        <el-table-column label="载具编码" align="center" key="vehicleCode" prop="vehicleCode"  :show-overflow-tooltip="true" />
      </el-table>
      <pagination
        v-show="totalMaterial>0"
        :total="totalMaterial"
        :page.sync="queryParamsVehicle.pageNum"
        :limit.sync="queryParamsVehicle.pageSize"
        @pagination="handleSelectionChangeVehilce"
      />
    </el-dialog>

    <!-- 数据导入对话框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
                 :action="upload.url + '?updateSupport=' + upload.updateSupport +'&batchNumber=' + upload.batchNumber +'&bindType=' + upload.bindType" :disabled="upload.isUploading"
                 :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" checked onclick="return false" /> 是否更新已经存在的数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
                   @click="exportTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="cancelFiles">取 消</el-button>
      </div>
    </el-dialog>

  </div>
</template>

<script>
import { listStockin2, getStockin, delStockin, addStockin, updateStockin ,getStockinCodeAndCreate,getStockinDetails} from "@/api/system/logistics/warehousing/stockin";
import { getOrderDetailList2 } from '@/api/system/logistics/warehousing/arrival'
import { listWarehouse2, listWarehouseViewByType} from "@/api/system/warehouse";
import { listCustomer } from '@/api/system/customer'
import { SelectionChangeMaterial } from '@/api/system/purchase/apply'
import {getStatistics } from "@/api/system/webSocket";
import {getBindList } from "@/api/system/logistics/warehousing/stockin";
import {getListAll } from "@/api/system/vehicle";
import { getToken } from "@/utils/auth";
export default {
  name: "NoOrderStockin",
  dicts: ['tb_stock_in_type'],
  data() {
    return {
      filteredStockInType:[],
      dis:false,
      addMaterialFlag:true,
      deleteMaterialFlag:true,
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      openMaterial:false,

      openVehcile: false,
      materialCodeList: [],


      loadingTable:true,
      loadingTable3:true,
      loadingTable4:true,
      showOrNot:true,
      multipleSelection:[],
      disOrde: false,
      multipleSelection2:[],
      // 选择物料界面所有的物料数据
      materialList: [],
      //绑定框里面的数据
      vehiclelList: [],
      //新增页面添加物料弹出库总条数
      totalMaterial:0,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      titleVehcile: "",
      //申购总量list
      zonNumList:[],

      //绑定数量（15/20）
      vehicleBindNum: "",


      // 非多个禁用
      multiple2: true,
      //关联表NO列表
      refTableRCodeList:[],
      //已经添加过的关联表订单CODE列表
      inStockinrefTableCodeList:[],
      //共丰入库库位列表
      warehouseList:[],
      //客户存放list
      customerList:[],
      //客户Name存放list
      customerNameList:[],
      //客户CODE和Name组合存放list
      customerCodeAndNameList:[],
      //客户CODE存放list
      customerCodeList:[],
      //表格刷新key
      tableKey: 0,
      // 日期范围
      dateRange: [],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 其他入库表格数据
      stockinList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        stockInCode: null,
        inType: null,
        refTableCode: null,
        inTime: null,
        createTime: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      //查询采购订单表CODE
      queryParamsOrder: {
        orderStatus:'shtg',
        purchaseType:null,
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
      //绑定载具编码参数
      queryParamsVehicle:{
        pageNum: 1,
        pageSize: 10,
        materialCode:null,
        batchNumber: null,
        bindType: "1",
      },

      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        batchNumber:"",
        bindType:"1",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 1,
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/bind/other/importData"
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
        inType: [
          { required: true, message: "请选择到货来源", trigger: "blur" }
        ],
        inLocation:[
          { required: true, message: "请选择入库库位", trigger: "blur" }
        ],
        customerCode: [
          { required: true, message: "请选择客户NO", trigger: "blur" }
        ],
        inTime: [
          { required: true, message: "请选择入库时间", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
    this.getWarehouse();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    fitlterStockinType(){
      this.filteredStockInType = this.dict.type.tb_stock_in_type.filter(item => {
        return item.value === 'qtrk';
      });
    },
    handMaterial(val) {
      this.multipleSelection = val;
    },


    handVehicle(){

    },

    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.$nextTick(()=>{
        this.$refs.material_table_ref.clearSelection(); //清除之前的选中状态
      })
      this.queryParamsMaterialCode.materialName = "";
      this.handleSelectionChangeMaterial();
    },

    /** 重置绑定表格按钮操作 */
    resetQueryVehicle(){
      this.$nextTick(()=>{
        this.$refs.material_table_ref.clearSelection(); //清除之前的选中状态
      })
      this.queryParamsVehicle.materialCode = "";
      this.vehiclelList = [];
      this.vehicleBindNum = "";
    },
  


    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.$nextTick(()=>{
        this.$refs.material_table_ref.clearSelection(); //清除之前的选中状态
      })
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
    },

    //查询绑定数据
    handleQueryVehicle(){
      this.queryParamsVehicle.pageNum = 1;
      this.handleSelectionChangeVehilce();
    },


    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.loadingTable3 = true;
      let ids = [];
      if (this.form.saleList !=null){
        for(var i=0; i<this.form.saleList.length ;i++){
          ids.push(this.form.saleList[i].id)
        }
      }
      this.queryParamsMaterialCode.ids = ids+'';
      this.queryParamsMaterialCode.materialCode=this.queryParamsMaterialCode.materialName;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        // if (this.form.saleList!=null){
        //   let newArr = this.materialList.filter((x) => !this.form.saleList.some((item) => x.materialCode === item.materialCode));
        //   this.materialList = newArr;
        // }
        this.totalMaterial = response.total;
        this.loadingTable3 = false;
      });
    },

    // 查询绑定中的loaing中的数据信息
    handleSelectionChangeVehilce(){
      this.loadingTable4 = true;
      getListAll(this.queryParamsVehicle).then(res =>{
        this.vehiclelList = res.rows;
        this.vehicleBindNum = res.rows[0].vehicleBind;
      });
      
      this.loadingTable4 = false;
    },


    /** 查询库位下拉框列表 */
    getWarehouse() {
      this.warehouseList=[];
      let params = {
        customerType: null // 客户类型:bcs包材商,jc老窖酒厂,null共丰
      }
      listWarehouseViewByType(params).then(response => {
        for (let a = 0; a < response.data.length; a++) {
          let item = {
            label: response.data[a].topName+"/"+response.data[a].parentName+"("+response.data[a].warehouseName+")",
            value: response.data[a].warehouseName
          }
          this.warehouseList.push(item)
        }
      });
    },
    /** 新增物料界面确定按钮 */
    submitFormMaterial() {
      this.$nextTick(()=>{
        this.$refs.material_table_ref.clearSelection(); //清除之前的选中状态
      })
      if(this.form.saleList == undefined || this.form.saleList .length <= 0){
        this.form.saleList = this.multipleSelection;
        // this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialName = "";
        this.openMaterial= false;
      }else{
        for(let i = 0; i<this.multipleSelection.length;i++){
          for(let j=0;j<this.form.saleList.length;j++){
            if(this.form.saleList[j].materialCode == this.multipleSelection[i].materialCode){
              this.$modal.msgError("选中数据有已经被添加的");
              return ;
            }
          }
        }
        for(let i = 0; i<this.multipleSelection.length;i++){
          this.form.saleList.push(this.multipleSelection[i]);
        }
        // this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialName = "";
        this.openMaterial= false;
      }

    },
    //关闭选择物料界面
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
    },

    //关闭绑定编码界面
    cancelvehicle(){
      this.openVehcile = false;
      this.queryParamsVehicle.materialCode = "";
      this.materialCodeList = [];
      this.vehiclelList = [];
      this.vehicleBindNum = "";
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "载具编码数据导入";
      this.upload.open = true;
    },

    /** 下载模板操作 */
    exportTemplate() {
          this.download('system/bind/other/exportTemplate', {
        }, `载具编码数据模版_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },
    //取消清除文件
    cancelFiles(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    },
    

    //新增页面表格数据多选框内容
    handMaterial2(val) {
      this.multipleSelection2 = val;
      this.multiple2 = !val.length
    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      var newArr = this.form.saleList.filter((v) => this.multipleSelection2.every((val) => val.materialCode!= v.materialCode));
      // this.form.saleList = newArr;
      this.$modal.msgSuccess("操作成功");
      this.form.saleList = newArr;
      this.$forceUpdate();
      this.loadingTable = false;
    },
    //添加物料操作按钮
    handleAddMaterial() {
      this.loadingTable3 = true;
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();

      this.$nextTick(()=>{
        this.$refs.material_table_ref.clearSelection(); //清除之前的选中状态
      })
    },

    /** 查询其他入库列表 */
    getList() {
      this.loading = true;
      listStockin2(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.stockinList = response.rows;
        for (let i = 0;i<response.rows.length;i++){
          this.inStockinrefTableCodeList.push(response.rows[i].refTableCode);
        }
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        stockInCode: null,
        inType: null,
        refTableName: null,
        refTableCode: null,
        inUserid: null,
        inLocation: null,
        inTime: null,
        billStatus: "0",
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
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
      this.resetForm("queryForm");
      this.dateRange = [];
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.fitlterStockinType()
      this.addFlag=true;
      this.showOrNot=true;
      this.updateFlag=false;
      this.deleteFlag=false;
      this.dis = false;
      this.addMaterialFlag = true;
      this.deleteMaterialFlag = true;
      this.reset();
      this.refTableRCodeList=[];
      this.open = true;
      this.title = "添加其他入库";
      this.form.stockInCode = "自动生成";
      // this.form.inLocation="固定资产库位";
      // getStockinCodeAndCreate().then(response => {
      //   this.form.stockInCode = response.data.stockInCode;
      //   this.form.createBy = response.data.createBy;
      //   this.form.inLocation="固定资产库位";
      // });
      listCustomer(this.queryParamsCustomer).then(response => {
        this.customerList = response.rows;
        for (let i = 0; i < this.customerList.length; i++) {
          this.customerCodeAndNameList[i] = this.customerList[i].customerCode + '('+ this.customerList[i].customerName  +')';
        }
        this.total = response.total;
        this.loading = false;
      });
      this.loadingTable=false;

    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.addFlag=false;
      this.showOrNot=false;
      this.updateFlag=true;
      this.deleteFlag=true;
      this.dis = true;
      this.addMaterialFlag = false;
      this.deleteMaterialFlag = false;
      let code = row.stockInCode;
      const id = row.id || this.ids
      this.currentDataId = id;
      getStockin(id).then(response => {
        this.form = response.data;
        // this.form.inLocation="办公用品库位";
        this.open = true;
        this.title = "查看其他入库详情";
        let orderCode = this.form.refTableCode;
        this.form.customerCode = response.data.customerCode + '' + response.data.customerName;
        getOrderDetailList2(orderCode).then(response => {
          this.zonNumList = response.data;
        });
        getStockinDetails(code).then(response =>{
          this.form.saleList = response.data;
          for (let i=0;i<this.zonNumList.length;i++){
            this.form.saleList[i].purchaseNum = this.zonNumList[i].purchaseNum;
          }
          this.$forceUpdate();
          this.open = true;
          this.title = "查看其他入库详情";
          this.loadingTable=false;
        })
      });
    },

    vehicleCodingBinding(row){
      this.reset();
      getBindList(row.stockInCode,"1").then(res =>{
          for (let i = 0; i < res.data.length; i++) {
          this.materialCodeList.push("(" + res.data[i].materialName + ")" + res.data[i].materialCode);
        }
        this.queryParamsVehicle.batchNumber = row.stockInCode;
      });

      this.upload.batchNumber = row.stockInCode;
      this.openVehcile = true;
      this.titleVehcile = "绑定载具编码详情";
      // this.loadingTable=false;
    },



    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if(!this.validateTableDataTop()){
        this.disOrde = false;
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateStockin(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          } else {
            addStockin(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
              getStatistics().then(response => {
			      });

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
      this.$modal.confirm('是否确认删除其他入库编号为"' + ids + '"的数据项？').then(function() {
        return delStockin(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/stockin/export', {
        ...this.queryParams
      }, `stockin_${new Date().getTime()}.xlsx`)
    },
    //新增时数据校验
    validateTableDataTop(){
      if(this.form.saleList==null){
        this.$modal.msgError("操作失败！请先添加物料");
        return false;
      } else {
        for (let i = 0; i < this.form.saleList.length; i++) {
          if (typeof (this.form.saleList[i].inNum) == 'undefined') {
            this.$modal.msgError("操作失败,请填写本次入库数量");
            return false;
          }
        }
        return true;
      }
      },
  }
};
</script>
