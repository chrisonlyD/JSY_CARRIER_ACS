<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="单据号" prop="djh">
        <el-input
          v-model="queryParams.djh"
          placeholder="请输入单据号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="业务类型" prop="wttyp">
        <el-select
          v-model="queryParams.wttyp"
          placeholder="请选择业务类型"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_ewm_trans_data_wttyp"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->
      <el-form-item label="过账状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择过账状态"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_ewm_trans_data_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="传入时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
<!--
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-success"
          size="mini"
          @click="submitForm"
          :disabled="multiple"
        >批量过账</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增转移过账单</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <!-- <el-table-column type="selection" width="55" align="center"   :show-overflow-tooltip="true" :reserve-selection="true"/> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="酒企编号" align="center" prop="distilleryNo" min-width="200px" />
      <el-table-column label="仓库号" align="center" prop="lgnum" width="120px"  />
      <el-table-column label="单据号" align="center" prop="djh" min-width="220px"  >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.djh }}</a>
        </template>
      </el-table-column>
      <el-table-column label="供应商编号" align="center" prop="vendor"min-width="200px" />
      <el-table-column label="外围系统用户名" align="center" prop="outsystemUser"min-width="150px" />
      <!-- <el-table-column label="传入日期" align="center" prop="crdat" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.crdat, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="业务类型" align="center" prop="wttyp" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_ewm_trans_data_wttyp" :value="scope.row.wttyp"/>
        </template>
        </el-table-column>
      <el-table-column label="传入时间" align="center" prop="crdtm" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.crdtm) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_ewm_trans_data_status" :value="scope.row.status"/>
        </template>
        </el-table-column>
      <!-- <el-table-column label="备注" align="center" prop="remark" /> -->
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 回显对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%"   append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent >
      <el-row>
        <el-col :span="24">
          <!-- <el-button type="primary" size="mini" @click="submitForm"  :disabled="multiple1">过账(单条)</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="仓库号" prop="lgnum"  label-width="120px">
              <el-input v-model="form.lgnum" placeholder="仓库号" :disabled="disabledflag"  style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据号" prop="djh" label-width="120px">
              <el-input v-model="form.djh" placeholder="单据号" disabled style="width:220px"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="供应商编号" prop="vendor" label-width="120px">
              <el-input v-model="form.vendor" placeholder="供应商编号" :disabled="disabledflag" style="width:220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="外围系统用户名" prop="outsystemUser" label-width="120px">
              <el-input v-model="form.outsystemUser" placeholder="外围系统用户名" :disabled="disabledflag" style="width:220px"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="业务类型" prop="wttyp" label-width="120px">
              <el-select v-model="form.wttyp" placeholder="业务类型"   disabled style="width:220px">
                <el-option v-for="dict in dict.type.tb_ewm_trans_data_wttyp" :key="dict.value" :label="dict.label"
                  :value="dict.value" ></el-option>
              </el-select>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="日期" prop="crdtm" label-width="120px" >
              <el-date-picker clearable v-model="form.crdtm" type="date" value-format="yyyy-MM-dd" :disabled="disabledflag"
                placeholder="请选择日期" style="width:220px">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注" prop="remark" label-width="120px">
              <el-input v-model="form.remark"  placeholder="请输入内容" :disabled="disabledflag" style="width:220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode"   disabled style="width:220px" placeholder="该单未选择选组件创建"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-row :gutter="10">
        <el-col :span="6">
          <el-table border :data="form.palletList"  height="300" >
            <el-table-column label="托盘数据" align="center"  >
              <el-table-column label="托盘NO" align="center" key="hu" prop="hu"
                :show-overflow-tooltip="true" />
              </el-table-column>

            </el-table>
        </el-col>
        <el-col :span="18">
      <el-table border :data="form.materialList"  height="300"  >
        <el-table-column label="包材数据" align="center"  >
          <!-- <el-table-column label="包材物料号" align="center" key="matnr1" prop="matnr1"
            :show-overflow-tooltip="true" /> -->
          <el-table-column label="循环载具物料" align="center" key="matnr2" prop="matnr2"
            :show-overflow-tooltip="true" />
          <el-table-column label="数量" align="center" key="qty" prop="qty"
            :show-overflow-tooltip="true" />
            <el-table-column label="单位" align="center" key="unit" prop="unit" :show-overflow-tooltip="true" >
          </el-table-column>
          </el-table-column>
        </el-table>
          </el-col>
          </el-row>
    </el-dialog>


    <!-- 新增 -->
    <el-dialog center :title="title1" :visible.sync="open1" width="65%"   append-to-body align="center" :close-on-click-modal ="false" @close="cancel1" @submit.native.prevent >
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading="billLoading">生成过账单</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel1">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form1" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="移库单NO" prop="djh" label-width="120px">
              <el-input v-model="form1.djh" placeholder="单据号" disabled style="width:220px"/>
            </el-form-item>
          </el-col>
            <el-col :span="12">
            <el-form-item label="酒企" prop="distilleryNo" label-width="120px">
              <el-select v-model="form1.distilleryNo" clearable placeholder="请选择酒企" filterable style="width:220px" >
                <el-option v-for="(item) in customerList1" :label="item.customerCode +'/'+item.customerName" :key="item.customerCode" :value="item.customerCode"></el-option>
              </el-select>
            </el-form-item>

          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="业务类型" prop="wttyp" label-width="120px">
              <el-select v-model="form1.wttyp" placeholder="业务类型"   disabled style="width:220px">
                <el-option v-for="dict in dict.type.tb_ewm_trans_data_wttyp" :key="dict.value" :label="dict.label"
                  :value="dict.value" ></el-option>
              </el-select>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="日期" prop="crdtm" label-width="120px" >
              <el-date-picker clearable v-model="form1.crdtm" type="date" value-format="yyyy-MM-dd HH:mm:ss " :disabled="disabledflag"
                placeholder="请选择日期" style="width:220px">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注" prop="remark" label-width="120px">
              <el-input v-model="form1.remark"  placeholder="请输入内容" :disabled="disabledflag" style="width:220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form1.packingMaterialAssemblyCode"   disabled style="width:220px" placeholder="该单未选择选组件创建"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-row>
          <el-col :span="24">
            <el-row style="margin-bottom: 10px;">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddPallet">添加托盘</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
              :disabled="multiple2">删除托盘</el-button>
              <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddMaterial">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete3()"
              :disabled="multiple3">删除物料</el-button>
              <el-button  type="primary" v-if="addFlagIsShow1" icon="el-icon-circle-plus-outline" size="mini"
          @click="AddGroupTemplate" :disabled="materialButten">添加组件</el-button>
        </el-row>
          </el-col>
        </el-row>
      <el-row :gutter="10">
        <el-col :span="6">
          <el-table border :data="form1.palletList"  height="300" @selection-change="handPallect">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="托盘数据" align="center"  >
              <el-table-column label="托盘NO" align="center" key="hu" prop="hu"
                :show-overflow-tooltip="true" />
              </el-table-column>

            </el-table>
        </el-col>
        <el-col :span="18">
      <el-table border :data="form1.materialList"  height="300"  @selection-change="handPallectMaterial" >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="包材数据" align="center"  >
          <el-table-column label="物料NO" align="center" key="matnr2" prop="matnr2"
            :show-overflow-tooltip="true" />
          <el-table-column label="数量" align="center" key="qty" prop="qty" min-width="40px"
            :show-overflow-tooltip="true" >
            <template slot-scope="scope">
                  <el-input   v-model="scope.row.qty" type="text" size="small" maxLength = '10'
                              oninput="value=value.replace(/^(0+)|[^\d]+/g,'')" placeholder="请输入本次到货数量" required  />
                </template></el-table-column>
            <el-table-column label="单位" align="center" key="unit" prop="unit" :show-overflow-tooltip="true" min-width="40px" >
          </el-table-column>
          </el-table-column>
        </el-table>
          </el-col>
          </el-row>
    </el-dialog>
<!-- 选择托盘 -->
  <!-- 托盘绑定唯一码 -->
  <el-dialog center :title="titlePallect" :visible.sync="openPallect" width="65%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelPallect" @submit.native.prevent >
      <el-form :model="queryParamsPallect" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormPallect" size="mini" icon="el-icon-circle-check"
            :disabled="multiplePallect">确 定 </el-button>
        </el-form-item>
        <el-form-item label="托盘NO:" prop="vehicleCode">
          <el-input v-model="queryParamsPallect.vehicleCode" placeholder="托盘NO" clearable
            @keyup.enter.native="handleQueryVehicle" />
        </el-form-item>
        <el-form-item label="所属企业NO:" prop="customerCode">
          <el-input v-model="queryParamsPallect.customerCode" placeholder="所属企业NO" clearable
            @keyup.enter.native="handleQueryVehicle" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryVehicle">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
        </el-form-item>
     </el-form>
    <el-table  :data="form1.vehicleList"  v-loading="loadingPallect"   height="500" @selection-change="handVehicle"  :row-key="getrowkeys1" ref="table1">
      <el-table-column type="selection"  align="center" :reserve-selection="true"/>
      <el-table-column label="载具NO" align="center" prop="vehicleCode" >
      </el-table-column>
      <el-table-column label="所属企业NO" align="center" prop="customerCode" />
    </el-table>
    <pagination
      v-show="totalPallect>0"
      :total="totalPallect"
      :page.sync="queryParamsPallect.pageNum"
      :limit.sync="queryParamsPallect.pageSize"
      @pagination="getListPallect"
    />
  </el-dialog>




     <!-- 新增页面添加物料按钮弹出框 -->
     <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
            :disabled="multiple4">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料名称:" prop="materialName">
          <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
            @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="materialList1" v-loading="loadingTable" @selection-change="handMaterial" height="500" :row-key="getrowkeys2"  ref="table2">
        <el-table-column type="selection" label="序号" width="100" align="center"  :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
          :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
          :show-overflow-tooltip="true" />
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="handleSelectionChangeMaterial" />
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
import { listData, getData, stransfer,getdhjNo,SelectionChangePallect,vehicleOutAndIn } from "@/api/system/ewmApi/ewmData";
import {SelectionChangeMaterial ,SelectionChangeMaterial2} from "@/api/system/sale/demand";
import { selectAllByTemplateCode,selectMaterialTemplate} from "@/api/system/groupTemplate"
import { listCustomerList} from "@/api/system/customer";
export default {
  name: "EwmApi1",
  dicts: ['tb_ewm_trans_data_status','tb_ewm_trans_data_wttyp'],
  data() {
    return {
      billLoading: false,//生成过账单加载
      customerList1:null,
      materialList1:[],
      totalMaterial:0,
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
       // 非多个禁用
      multiple2: true,
      multiple3: true,
      multiple4: true,
      openPallect:false,
      titlePallect: "",
      disabledflag:true,
      addFlagIsShow1: true,
      loadingTable4: true,
      //添加物料成功之后禁用
      materialButten: false,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      dateRange: [],
      // 遮罩层
      loading: true,
      loadingPallect:true,
      loadingTable:true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      multiplePallect: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      totalPallect:0,
      // EWM接口出入库同步表表格数据
      dataList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
         // 弹出层标题
         title1: "",
      // 是否显示弹出层
      open1: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        distilleryNo: null,
        lgnum: null,
        djh: null,
        wttyp: 2,
        status:null
      },
        //新增页面添加物料模板弹出参数
        queryParamsGroupTemplate:{
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
        // 查询参数
        queryParamsPallect: {
        pageNum: 1,
        pageSize: 10,
        vehicleCode:null,
        customerCode:null
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      // 表单参数
      form: {},
      // 表单参数
      form1: {},
      // 表单校验
      rules: {

        lgnum: [
          { required: true, message: "请输入仓库号", trigger: "blur" }
        ],
        // djh: [
        //   { required: true, message: "请输入单据号", trigger: "blur" }
        // ],
        vendor: [
          { required: true, message: "请输入供应商编号", trigger: "blur" }
        ],
        outsystemUser: [
          { required: true, message: "请输入外围系统用户名", trigger: "blur" }
        ],
        crdtm: [
          { required: true, message: "请选择日期", trigger: "blur" }
        ],
        distilleryNo: [
          { required: true, message: "请选择酒企", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    getrowkeys3(row) {
          return row.id
        },
    getrowkeys1(row) {
        return row.id
    },
    getrowkeys2(row) {
        return row.id
    },
    /** 查询EWM接口出入库同步表列表 */
    getList() {
      this.loading = true;
      listData(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.dataList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.materialButten = false;
      this.reset();
      this.disabledflag=true;
    },
    // 取消按钮
    cancel1() {
      this.open1 = false;
      this.materialButten = false;
      this.reset1();
      this.disabledflag=true;
    },

    cancelGroupTemplate() {
      this.openGroupTemplate = false;
      this.queryParamsGroupTemplate.templateTitle =  "";
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },

    // 取消按钮
    cancelPallect() {
      this.openPallect = false;
      this.queryParamsPallect.vehicleCode=null;
          this.queryParamsPallect.customerCode = null;
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        distilleryNo: null,
        lgnum: null,
        djh: null,
        packingMaterialAssemblyCode:null,
        wttyp: null,
        vendor: null,
        outsystemUser: null,
        crdat: null,
        crdtm: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        materialList:[],
        palletList:[]
      };
      this.resetForm("form");
    },
     // 表单重置
     reset1() {
      this.form1 = {
        id: null,
        distilleryNo: null,
        lgnum: null,
        djh: null,
        wttyp: null,
        vendor: null,
        outsystemUser: null,
        packingMaterialAssemblyCode:null,
        crdat: null,
        crdtm: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        materialList:[],
        palletList:[],
        multipleSelection:[],
        vehicleList:[],
        multipleSelection1:[],
        multipleSelection3:[],
        multipleSelection4:[],
        tbEwmTransDataDetailMaterial:[],
        tbEwmTransDataDetailPallet:[],
        multipleSelection3:[],
        //物料模板添加选中的数据
        templateList: [],
      };
      this.resetForm("form1");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();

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
      this.single = selection.length!==1
      this.multiple = !selection.length
      this.list=selection
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.multiple1=true;
      this.addFlagIsShow1 = false;
      this.reset();
      const id = row.id;
      this.list=row;
      this.ids=[row.id];
      if(row.status==1||row.wttyp==2){
        this.multiple1=true;
      }else{
        this.multiple1=false;
      }
      getData(id).then(response => {
        this.form = response.data;
        this.form.materialList=response.data.tbEwmTransDataDetailMaterial;
        this.form.palletList=response.data.tbEwmTransDataDetailPallet;
        this.open = true;
        this.title = "老窖载具数据详情";
      });
    },
   /** 新增按钮操作 */
    handleAdd() {
      this.addFlagIsShow1 = true;
      this.disabledflag=false;
      this.reset1();
      this.form1.wttyp="2"
      this.open1 = true;
      this.title1 = "新增老窖返回过账单";
      this.getCustomerList();

    //回显下一个会生成的单据号
     this.form1.djh = '自动生成'
      // getdhjNo().then(response => {
      //   this.form1.djh = response.data.djh;
      // });
    },
    //新增页面添加物料模板多选框
    handGroupTemPlate(val){
      this.form.multipleSelection3 = val;
    },

    //新增页面添加物料模板操作按钮
    AddGroupTemplate() {
      this.disabled = false
      this.openGroupTemplate = true;
      this.titleGroupTemplate = "添加组件";
      this.handleQueryGroupTemplate();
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
   //查询客户名称
   getCustomerList(){
      listCustomerList().then(response => {
        let d =[];
        for(let a =0; a<response.data.length;a++){
          // response.data[a].customerCode="("+response.data[a].customerCode+")"+response.data[a].customerName;
       if(response.data[a].customerType=="jc"){
            d.push(response.data[a]);
          }
        }
          this.customerList1=d;
      });
    },
    validateTableDatafo(){
      if(this.form.multipleSelection3.length > 1){
        this.$modal.msgError("只能选择一个物料模板,请重新选择");
        return false;
      }
      return true;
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
          this.form1.materialList = response.data
          for(let k = 0;k<response.data.length;k++){
        this.$set(this.form1.materialList[k], 'qty',  response.data[k].materialNum)
        this.$set(this.form1.materialList[k],'matnr2',"("+response.data[k].materialCode+")"+response.data[k].materialName)
        this.$set(this.form1.materialList[k],'unit',response.data[k].materialUnit)
          }
          this.$set(this.form1, 'packingMaterialAssemblyCode', this.form.multipleSelection3[0].templateCode )
          this.openGroupTemplate = false;
          this.materialButten =  true;
      });
      // this.$modal.msgSuccess("添加物料成功");
    }

    },

    /** 提交按钮 */
    submitForm() {
      console.log("方法进入+++++++++++");
      this.$refs["form"].validate(valid => {
      console.log("valid="+valid);
        if (valid) {
          this.$modal.confirm('是否确认生成', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
          }).then(() => {
              if (this.form1.materialList.length==0) {
                this.$modal.msgError("请添加物料数据");
                console.log("1");
                return false;
              }
              let index = null;
              for(let a=0;a<this.form1.materialList.length;a++){
                console.log("a="+a);
                for (var i = 0; i < this.form1.materialList[a].matnr2.length; i++) {
                  console.log("i="+i);
                if (this.form1.materialList[a].matnr2[i] == ')') {
                    index = i;
                    break;
                }
              }
              this.form1.materialList[a].matnr2=this.form1.materialList[a].matnr2.slice(1, index)
              console.log("this.form1.materialList[a].matnr2="+this.form1.materialList[a].matnr2);
              console.log("this.form1.materialList[a].matnr2.slice(1, index)="+this.form1.materialList[a].matnr2.slice(1, index));
              }
              this.form1.tbEwmTransDataDetailPallet=this.form1.palletList;
              console.log("this.form1.tbEwmTransDataDetailPallet="+this.form1.tbEwmTransDataDetailPallet);
              console.log("this.form1.palletList="+this.form1.palletList);
              this.form1.tbEwmTransDataDetailMaterial=this.form1.materialList
              console.log("this.form1.tbEwmTransDataDetailMaterial="+this.form1.tbEwmTransDataDetailMaterial);
              console.log("this.form1.materialList="+this.form1.materialList);
              this.billLoading = true
              vehicleOutAndIn(this.form1).then(response => {
                this.$modal.msgSuccess("生成成功");
                this.open1 = false;
                this.getList();
                this.billLoading = false
              });
            }).catch(() => {
            this.billLoading = false
          });
        }else{
          console.log("valid,else="+valid);
          this.billLoading = false
        }
      });
    },

//添加托盘弹出库

    //新增页面添加托盘操作按钮
    handleAddPallet() {
      this.openPallect = true;
      this.titlePallect = "添加托盘";
      this.getListPallect();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
        /** 新增页面托盘表格删除按钮操作 */
      handleDelete2() {
      var newArr = this.form1.palletList.filter((v) => this.form1.multipleSelection.every((val) => val.vehicleCode != v.vehicleCode));
      this.$modal.msgSuccess("删除成功");
      this.form1.palletList = newArr;
    },
      //新增页面表格数据多选框内容
      handPallect(selection) {
      this.form1.multipleSelection = selection;
      this.multiple2 = !selection.length
    },

        //查询获取载具
        handleQueryVehicle() {
      this.queryParamsPallect.pageNum = 1;
      this.getListPallect();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
        /** 重置新增表格按钮操作 */
        resetQueryVehicle() {
          this.queryParamsPallect.vehicleCode=null;
          this.queryParamsPallect.customerCode = null;
          this.handleQueryVehicle();
    },
     /** 新增页面添加物料按钮表格确定按钮 */
     submitFormPallect() {
      for (var i = 0; i < this.form1.multipleSelection1.length; i++) {
        this.form1.palletList.push(this.form1.multipleSelection1[i]);

      }
     for(let a=0;a<this.form1.palletList.length;a++){
        this.form1.palletList[a].hu=this.form1.palletList[a].vehicleCode
     }
      this.$modal.msgSuccess("添加物料成功");
      this.queryParamsPallect.vehicleCode = null;
      this.queryParamsPallect.customerCode = null;
      this.queryParamsPallect.pageNum = 1;
      this.form1.multipleSelection1 = [];
      this.openPallect = false;

    },

        //新增页面添加物料按钮表格数据多选框状态改变
        handVehicle(selection) {
      this.form1.multipleSelection1 = selection;
      this.multiplePallect = !selection.length
    },
        // 查询新增页面添加托盘按钮表格中的数据
      getListPallect() {
      var ids = [];
      for (var i = 0; i < this.form1.palletList.length; i++) {
        ids.push(this.form1.palletList[i].id)
      }
      this.queryParamsPallect.ids = ids + '';
      this.loadingPallect = true;
      SelectionChangePallect(this.queryParamsPallect).then(response => {

        this.form1.vehicleList = response.rows;
        for(let a=0;a<this.form1.vehicleList.length;a++){
            this.form1.vehicleList[a].customerCode="("+this.form1.vehicleList[a].customerCode+")"+this.form1.vehicleList[a].customerName
        }
        this.totalPallect = response.total;
        // var newArr = response.rows.filter((v) => this.form.saleList.every((val) => val.materialCode!= v.materialCode));
        // this.materialList = newArr
        this.loadingPallect = false;

      });
    },


    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;

    },
        //新增页面添加物料操作按钮
        handleAddMaterial() {
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table2.clearSelection(); //清除之前的选中状态
      })
    },
        /** 新增页面表格删除按钮操作 */
        handleDelete3() {
      var newArr = this.form1.materialList.filter((v) => this.form1.multipleSelection3.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.materialButten = false;
      this.form1.materialList = newArr;
    },
          //新增页面表格数据多选框内容
      handPallectMaterial(selection) {
      this.form1.multipleSelection3 = selection;
      this.multiple3 = !selection.length
    },
     /** 新增页面添加物料按钮表格确定按钮 */
     submitFormMaterial() {
      for (var i = 0; i < this.form1.multipleSelection4.length; i++) {
        this.form1.materialList.push(this.form1.multipleSelection4[i]);

      }
      for(let a=0;a<this.form1.materialList.length;a++){
            this.form1.materialList[a].matnr2="("+this.form1.materialList[a].materialCode+")"+this.form1.materialList[a].materialName
        }
      this.$modal.msgSuccess("添加物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection4 = [];
      this.openMaterial = false;


    },

        //新增页面添加物料按钮表格数据多选框状态改变
        handMaterial(selection) {
      this.form1.multipleSelection4 = selection;
      this.multiple4 = !selection.length
    },
     //查询新增页面添加物料按钮表格搜索
     handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table2.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleQueryMaterial();
    },

        // 查询新增页面添加物料按钮表格中的数据
        handleSelectionChangeMaterial() {
      var ids = [];
      for (var i = 0; i < this.form1.materialList.length; i++) {
        ids.push(this.form1.materialList[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      this.queryParamsMaterialCode.distilleryNo=this.form1.distilleryNo;
      this.loadingTable = true;
      SelectionChangeMaterial2(this.queryParamsMaterialCode).then(response => {
        this.materialList1 = response.rows;
        this.totalMaterial = response.total;
        // var newArr = response.rows.filter((v) => this.form.saleList.every((val) => val.materialCode!= v.materialCode));
        // this.materialList = newArr
        this.loadingTable = false;

      });
    },
  }
};


</script>
